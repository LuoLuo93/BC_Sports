package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;

/** 近30日按天聚合行(伯俊ERP)。src: RETAIL=零售, SALE=销售出库, RETURN=销售退货 */
@Data
public class DailySalesRowVO {
    private String src;
    /** yyyyMMdd 数字 */
    private Integer day;
    /** 单据数 */
    private Integer orders;
    /** 净成交金额(元) */
    private BigDecimal amount;
}
