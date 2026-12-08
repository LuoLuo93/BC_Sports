package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;

/** 本月核心指标聚合行。win: CUR=本月1日至今, PREV=上月1日至上月同日 */
@Data
public class MonthSalesRowVO {
    private String win;
    private Integer orders;
    private BigDecimal amount;
}
