package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/** 销售总览大屏-近30日趋势。sales 单位:万元 */
@Data
public class SalesTrendVO {
    /** 日期标签 MM-dd,旧到新 */
    private List<String> days;
    /** 每日净成交金额(万元) */
    private List<BigDecimal> sales;
    /** 每日订单数(不含退货单) */
    private List<Integer> orders;
}
