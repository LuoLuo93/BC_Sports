package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.Date;

/** 伯俊ERP当日单据(按单汇总)。src: RETAIL=零售, SALE=销售出库, RETURN=销售退货 */
@Data
public class TodayBillVO {
    private String src;
    private Long billId;
    private Date billTime;
    private String storeCode;
    private String storeName;
    private String productName;
    private Integer itemCount;
    /** 成交金额(元)，退货为负数 */
    private BigDecimal amount;
}
