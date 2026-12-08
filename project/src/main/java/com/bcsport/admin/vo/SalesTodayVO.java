package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/** 销售总览大屏-今日数据。金额单位：元 */
@Data
public class SalesTodayVO {
    /** 净成交金额(零售+出库-退货) */
    private BigDecimal salesAmount;
    /** 订单数(不含退货单) */
    private int orderCount;
    private BigDecimal avgOrderAmount;
    /** 0-23时各小时净成交金额 */
    private List<BigDecimal> hourly;
    private List<Store> stores;
    private List<TodayBillVO> latest;
    /** 数据查询时间 HH:mm:ss */
    private String queriedAt;

    @Data
    public static class Store {
        private final String code;
        private final String name;
        private final BigDecimal amount;
    }
}
