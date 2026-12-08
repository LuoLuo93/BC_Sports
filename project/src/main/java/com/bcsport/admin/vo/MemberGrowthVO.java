package com.bcsport.admin.vo;

import lombok.Data;

import java.util.List;

/** 销售总览大屏-会员增长(企微新增客户,近12个月) */
@Data
public class MemberGrowthVO {
    /** yyyy-MM,旧到新 */
    private List<String> months;
    /** 每月新增客户数 */
    private List<Integer> counts;
}
