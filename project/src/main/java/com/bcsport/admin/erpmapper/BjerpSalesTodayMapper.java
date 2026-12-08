package com.bcsport.admin.erpmapper;

import com.bcsport.admin.vo.DailySalesRowVO;
import com.bcsport.admin.vo.MonthSalesRowVO;
import com.bcsport.admin.vo.TodayBillVO;

import java.util.List;

/** 伯俊ERP当日销售(只读) */
public interface BjerpSalesTodayMapper {
    List<TodayBillVO> selectTodayBills();

    /** 近30日按天聚合 */
    List<DailySalesRowVO> selectDailyTrend();

    /** 本月+上月同期汇总 */
    List<MonthSalesRowVO> selectMonthSummary();
}
