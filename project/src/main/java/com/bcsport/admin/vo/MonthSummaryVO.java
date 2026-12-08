package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;

/** 销售总览大屏-本月核心指标。环比=相对上月同期(上月1日至上月同日) */
@Data
public class MonthSummaryVO {
    /** 本月净成交金额(元) */
    private BigDecimal monthSalesAmount;
    /** 本月订单数(不含退货单) */
    private Integer monthOrderCount;
    /** 本月客单价(元) */
    private BigDecimal monthAvgOrderAmount;
    /** 本月日均净成交(元) */
    private BigDecimal monthAvgPerDayAmount;
    /** 本月已过天数 */
    private Integer monthDays;
    /** 销售额环比上月同期(%)，上月同期无数据时为null */
    private BigDecimal salesMom;
    private BigDecimal ordersMom;
    private BigDecimal avgMom;
}
