package com.bcsport.admin.service;

import com.bcsport.admin.erpmapper.BjerpSalesTodayMapper;
import com.bcsport.admin.bidwmapper.SalesBudgetFillDailyMapper;
import com.bcsport.admin.qywxmapper.VxCustomerlistdetailsFollowInfoMapper;
import com.bcsport.admin.vo.DailySalesRowVO;
import com.bcsport.admin.vo.GoalVO;
import com.bcsport.admin.vo.MemberGrowthVO;
import com.bcsport.admin.vo.MemberMonthRowVO;
import com.bcsport.admin.vo.MonthSalesRowVO;
import com.bcsport.admin.vo.MonthSummaryVO;
import com.bcsport.admin.vo.SalesTodayVO;
import com.bcsport.admin.vo.SalesTrendVO;
import com.bcsport.admin.vo.TodayBillVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.stream.Collectors;

/** 销售总览大屏-今日数据。结果缓存60秒，避免每个打开的页面都直接查ERP。 */
@Service
public class SalesTodayService {

    private static final long CACHE_MILLIS = 60_000L;

    @Autowired
    private BjerpSalesTodayMapper mapper;

    /** 店铺日预算(bidw数仓源),大屏目标达成用 */
    @Autowired
    private SalesBudgetFillDailyMapper salesBudgetMapper;

    /** 企微客户(SQL Server源),大屏会员增长用 */
    @Autowired
    private VxCustomerlistdetailsFollowInfoMapper followInfoMapper;

    private SalesTodayVO cache;
    private long cachedAt;

    public synchronized SalesTodayVO today() {
        long now = System.currentTimeMillis();
        // 跨天立即失效，避免零点后仍返回昨天的数
        SimpleDateFormat day = new SimpleDateFormat("yyyyMMdd");
        if (cache == null || now - cachedAt >= CACHE_MILLIS || !day.format(now).equals(day.format(cachedAt))) {
            cache = summarize(mapper.selectTodayBills(), new Date(now));
            cachedAt = now;
        }
        return cache;
    }

    private SalesTrendVO trendCache;
    private long trendCachedAt;

    /** 近30日趋势,同样60秒缓存+跨天失效(最后一天即当日,会随当天销售增长) */
    public synchronized SalesTrendVO trend() {
        long now = System.currentTimeMillis();
        SimpleDateFormat day = new SimpleDateFormat("yyyyMMdd");
        if (trendCache == null || now - trendCachedAt >= CACHE_MILLIS || !day.format(now).equals(day.format(trendCachedAt))) {
            trendCache = buildTrend(mapper.selectDailyTrend(), new Date(now));
            trendCachedAt = now;
        }
        return trendCache;
    }

    static SalesTrendVO buildTrend(List<DailySalesRowVO> rows, Date today) {
        Map<Integer, BigDecimal> amounts = new HashMap<>();
        Map<Integer, Integer> orderCounts = new HashMap<>();
        for (DailySalesRowVO row : rows) {
            BigDecimal amt = row.getAmount() == null ? BigDecimal.ZERO : row.getAmount();
            amounts.merge(row.getDay(), amt, BigDecimal::add);
            if (!"RETURN".equals(row.getSrc()) && row.getOrders() != null) {
                orderCounts.merge(row.getDay(), row.getOrders(), Integer::sum);
            }
        }
        SalesTrendVO vo = new SalesTrendVO();
        List<String> days = new ArrayList<>();
        List<BigDecimal> sales = new ArrayList<>();
        List<Integer> orders = new ArrayList<>();
        SimpleDateFormat keyFmt = new SimpleDateFormat("yyyyMMdd");
        SimpleDateFormat labelFmt = new SimpleDateFormat("MM-dd");
        Calendar cal = Calendar.getInstance();
        for (int i = 29; i >= 0; i--) {
            cal.setTime(today);
            cal.add(Calendar.DATE, -i);
            int key = Integer.parseInt(keyFmt.format(cal.getTime()));
            days.add(labelFmt.format(cal.getTime()));
            sales.add(amounts.getOrDefault(key, BigDecimal.ZERO)
                    .divide(new BigDecimal(10000), 2, RoundingMode.HALF_UP));
            orders.add(orderCounts.getOrDefault(key, 0));
        }
        vo.setDays(days);
        vo.setSales(sales);
        vo.setOrders(orders);
        return vo;
    }

    private MonthSummaryVO monthCache;
    private long monthCachedAt;

    /** 本月核心指标,60秒缓存+跨月失效 */
    public synchronized MonthSummaryVO month() {
        long now = System.currentTimeMillis();
        SimpleDateFormat monthFmt = new SimpleDateFormat("yyyyMM");
        if (monthCache == null || now - monthCachedAt >= CACHE_MILLIS || !monthFmt.format(now).equals(monthFmt.format(monthCachedAt))) {
            monthCache = buildMonth(mapper.selectMonthSummary(), new Date(now));
            monthCachedAt = now;
        }
        return monthCache;
    }

    static MonthSummaryVO buildMonth(List<MonthSalesRowVO> rows, Date today) {
        BigDecimal curAmount = BigDecimal.ZERO;
        BigDecimal prevAmount = BigDecimal.ZERO;
        int curOrders = 0;
        int prevOrders = 0;
        for (MonthSalesRowVO row : rows) {
            BigDecimal amt = row.getAmount() == null ? BigDecimal.ZERO : row.getAmount();
            int ord = row.getOrders() == null ? 0 : row.getOrders();
            if ("CUR".equals(row.getWin())) {
                curAmount = curAmount.add(amt);
                curOrders += ord;
            } else if ("PREV".equals(row.getWin())) {
                prevAmount = prevAmount.add(amt);
                prevOrders += ord;
            }
        }
        MonthSummaryVO vo = new MonthSummaryVO();
        vo.setMonthSalesAmount(curAmount);
        vo.setMonthOrderCount(curOrders);
        vo.setMonthAvgOrderAmount(curOrders == 0 ? BigDecimal.ZERO
                : curAmount.divide(new BigDecimal(curOrders), 2, RoundingMode.HALF_UP));
        Calendar cal = Calendar.getInstance();
        cal.setTime(today);
        int days = cal.get(Calendar.DAY_OF_MONTH);
        vo.setMonthDays(days);
        vo.setMonthAvgPerDayAmount(curAmount.divide(new BigDecimal(days), 2, RoundingMode.HALF_UP));
        vo.setSalesMom(momPercent(curAmount, prevAmount));
        vo.setOrdersMom(momPercent(new BigDecimal(curOrders), new BigDecimal(prevOrders)));
        vo.setAvgMom(momPercent(vo.getMonthAvgOrderAmount(),
                prevOrders == 0 ? null : prevAmount.divide(new BigDecimal(prevOrders), 2, RoundingMode.HALF_UP)));
        return vo;
    }

    /** 环比%=(本期-上期)/上期*100,上期为0或无时返回null */
    static BigDecimal momPercent(BigDecimal cur, BigDecimal prev) {
        if (prev == null || prev.signum() == 0) {
            return null;
        }
        return cur.subtract(prev)
                .divide(prev, 4, RoundingMode.HALF_UP)
                .multiply(new BigDecimal(100))
                .setScale(1, RoundingMode.HALF_UP);
    }

    private GoalVO goalCache;
    private long goalCachedAt;

    /** 本月目标达成:目标=日预算本月合计,已完成=本月净成交。60秒缓存+跨月失效 */
    public synchronized GoalVO goal() {
        long now = System.currentTimeMillis();
        SimpleDateFormat monthFmt = new SimpleDateFormat("yyyyMM");
        if (goalCache == null || now - goalCachedAt >= CACHE_MILLIS || !monthFmt.format(now).equals(monthFmt.format(goalCachedAt))) {
            BigDecimal target = salesBudgetMapper.selectMonthTarget();
            GoalVO vo = new GoalVO();
            vo.setTargetAmount(target == null ? BigDecimal.ZERO : target);
            vo.setCurrentAmount(month().getMonthSalesAmount());
            BigDecimal tgt = vo.getTargetAmount();
            vo.setPercent(tgt.signum() == 0 ? BigDecimal.ZERO
                    : vo.getCurrentAmount().divide(tgt, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal(100)).setScale(2, RoundingMode.HALF_UP));
            vo.setGapAmount(tgt.subtract(vo.getCurrentAmount()));
            goalCache = vo;
            goalCachedAt = now;
        }
        return goalCache;
    }

    private static final long MEMBERS_CACHE_MILLIS = 1_800_000L; // 30分钟:企微客户凌晨全量同步,日内不变

    private MemberGrowthVO membersCache;
    private long membersCachedAt;

    /** 会员增长:近12个月企微新增客户(按首次添加时间)。30分钟缓存+跨月失效 */
    public synchronized MemberGrowthVO members() {
        long now = System.currentTimeMillis();
        SimpleDateFormat monthFmt = new SimpleDateFormat("yyyyMM");
        if (membersCache == null || now - membersCachedAt >= MEMBERS_CACHE_MILLIS || !monthFmt.format(now).equals(monthFmt.format(membersCachedAt))) {
            membersCache = buildMembers(followInfoMapper.selectMonthlyNewMembers(), new Date(now));
            membersCachedAt = now;
        }
        return membersCache;
    }

    static MemberGrowthVO buildMembers(List<MemberMonthRowVO> rows, Date now) {
        Map<String, Integer> byMonth = new HashMap<>();
        for (MemberMonthRowVO row : rows) {
            if (row.getMonth() != null && row.getCnt() != null) {
                byMonth.put(row.getMonth(), row.getCnt());
            }
        }
        MemberGrowthVO vo = new MemberGrowthVO();
        List<String> months = new ArrayList<>();
        List<Integer> counts = new ArrayList<>();
        SimpleDateFormat keyFmt = new SimpleDateFormat("yyyy-MM");
        for (int i = 11; i >= 0; i--) {
            Calendar c = Calendar.getInstance();
            c.setTime(now);
            c.set(Calendar.DAY_OF_MONTH, 1);
            c.add(Calendar.MONTH, -i);
            String key = keyFmt.format(c.getTime());
            months.add(key);
            counts.add(byMonth.getOrDefault(key, 0));
        }
        vo.setMonths(months);
        vo.setCounts(counts);
        return vo;
    }

    static SalesTodayVO summarize(List<TodayBillVO> bills, Date queriedAt) {
        BigDecimal total = BigDecimal.ZERO;
        int orders = 0;
        BigDecimal[] hourly = new BigDecimal[24];
        Arrays.fill(hourly, BigDecimal.ZERO);
        Map<String, BigDecimal> storeAmounts = new HashMap<>();
        Map<String, String> storeNames = new HashMap<>();
        Calendar calendar = Calendar.getInstance();

        for (TodayBillVO bill : bills) {
            total = total.add(bill.getAmount());
            if (!"RETURN".equals(bill.getSrc())) {
                orders++;
            }
            if (bill.getBillTime() != null) {
                calendar.setTime(bill.getBillTime());
                int hour = calendar.get(Calendar.HOUR_OF_DAY);
                hourly[hour] = hourly[hour].add(bill.getAmount());
            }
            if (bill.getStoreCode() != null) {
                storeAmounts.merge(bill.getStoreCode(), bill.getAmount(), BigDecimal::add);
                storeNames.put(bill.getStoreCode(), bill.getStoreName());
            }
        }

        SalesTodayVO vo = new SalesTodayVO();
        vo.setSalesAmount(total);
        vo.setOrderCount(orders);
        vo.setAvgOrderAmount(orders == 0 ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(orders), 2, RoundingMode.HALF_UP));
        vo.setHourly(Arrays.asList(hourly));
        vo.setStores(storeAmounts.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(8)
                .map(e -> new SalesTodayVO.Store(e.getKey(), storeNames.get(e.getKey()), e.getValue()))
                .collect(Collectors.toList()));
        vo.setLatest(bills.stream()
                .filter(b -> b.getBillTime() != null)
                .sorted(Comparator.comparing(TodayBillVO::getBillTime).reversed())
                .limit(8)
                .collect(Collectors.toList()));
        vo.setQueriedAt(new SimpleDateFormat("HH:mm:ss").format(queriedAt));
        return vo;
    }
}
