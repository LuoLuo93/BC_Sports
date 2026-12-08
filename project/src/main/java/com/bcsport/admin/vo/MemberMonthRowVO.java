package com.bcsport.admin.vo;

import lombok.Data;

/** 企微新增客户月度行(销售总览大屏-会员增长) */
@Data
public class MemberMonthRowVO {
    /** yyyy-MM */
    private String month;
    /** 该月新增客户数(按首次添加时间) */
    private Integer cnt;
}
