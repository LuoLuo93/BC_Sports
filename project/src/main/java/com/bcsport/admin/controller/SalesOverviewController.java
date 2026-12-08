package com.bcsport.admin.controller;

import com.bcsport.admin.common.Result;
import com.bcsport.admin.service.SalesTodayService;
import com.bcsport.admin.vo.SalesTodayVO;
import com.bcsport.admin.vo.SalesTrendVO;
import com.bcsport.admin.vo.MonthSummaryVO;
import com.bcsport.admin.vo.GoalVO;
import com.bcsport.admin.vo.MemberGrowthVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.apache.shiro.authz.annotation.RequiresPermissions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Api(tags = "销售总览大屏")
@RestController
@RequestMapping("/api/big-screen/sales-overview")
public class SalesOverviewController {

    @Autowired
    private SalesTodayService salesTodayService;

    @ApiOperation("今日销售数据")
    @GetMapping("/today")
    @RequiresPermissions("bigscreen:sales-overview:query")
    public Result<SalesTodayVO> today() {
        return Result.success(salesTodayService.today());
    }

    @ApiOperation("近30日销售趋势")
    @GetMapping("/trend")
    @RequiresPermissions("bigscreen:sales-overview:query")
    public Result<SalesTrendVO> trend() {
        return Result.success(salesTodayService.trend());
    }

    @ApiOperation("本月核心指标")
    @GetMapping("/month")
    @RequiresPermissions("bigscreen:sales-overview:query")
    public Result<MonthSummaryVO> month() {
        return Result.success(salesTodayService.month());
    }

    @ApiOperation("本月目标达成")
    @GetMapping("/goal")
    @RequiresPermissions("bigscreen:sales-overview:query")
    public Result<GoalVO> goal() {
        return Result.success(salesTodayService.goal());
    }

    @ApiOperation("会员增长(企微新增客户)")
    @GetMapping("/members")
    @RequiresPermissions("bigscreen:sales-overview:query")
    public Result<MemberGrowthVO> members() {
        return Result.success(salesTodayService.members());
    }
}
