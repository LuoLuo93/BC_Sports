package com.bcsport.admin.vo;

import lombok.Data;

import java.math.BigDecimal;

/** 销售总览大屏-本月目标达成。目标=日预算表本月合计 */
@Data
public class GoalVO {
    /** 本月目标(元) = ODS_SALES_BUDGET_FILL_DAILY 本月合计 */
    private BigDecimal targetAmount;
    /** 本月已完成(元) = 净成交金额 */
    private BigDecimal currentAmount;
    /** 达成率(%) 2位小数 */
    private BigDecimal percent;
    /** 差额(元) = 目标-已完成,可为负(超额) */
    private BigDecimal gapAmount;
}
