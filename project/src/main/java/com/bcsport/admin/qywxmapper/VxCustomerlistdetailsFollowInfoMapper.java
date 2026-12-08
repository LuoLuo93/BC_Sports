package com.bcsport.admin.qywxmapper;

import com.bcsport.admin.entity.qywx.VxCustomerlistdetailsFollowInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * 企业微信外部联系人跟进信息Mapper
 */
@Mapper
public interface VxCustomerlistdetailsFollowInfoMapper {

    /**
     * 删除所有数据
     */
    void deleteAll();

    /**
     * 批量插入
     */
    void insertBatch(@Param("list") List<VxCustomerlistdetailsFollowInfo> list);

    /**
     * 影子表操作：全量同步先写 STG，成功后与主表 deleteAll 同一事务切换，失败保留主表旧数据
     */
    void clearStg();
    void insertBatchStg(@Param("list") List<VxCustomerlistdetailsFollowInfo> list);

    /**
     * 删除影子表中指定成员的follow_info(批次重跑前清掉半截数据，重跑整批全量重写不会重复)
     */
    void deleteStgByUserIds(@Param("userIds") List<String> userIds);

    /**
     * 分批回填 STG → 主表（返回本批行数）：表无唯一键，按全列稳定排序分页，
     * 完全重复的行彼此等价不会因分页边界丢失，每批一条语句秒级返回避免 Read timed out
     */
    int copyFromStgPage(@Param("offset") long offset, @Param("limit") int limit);

    /**
     * 查询所有数据
     */
    List<VxCustomerlistdetailsFollowInfo> selectAll();

    List<VxCustomerlistdetailsFollowInfo> selectByExternalUserids(@Param("externalUserids") List<String> externalUserids);

    /**
     * 分页查询某成员跟进的客户（关联外部联系人表获取客户名称/类型）
     */
    List<Map<String, Object>> selectCustomerPageByUserid(@Param("userid") String userid,
                                                         @Param("name") String name,
                                                         @Param("offset") int offset,
                                                         @Param("pageSize") int pageSize);

    /**
     * 查询某成员跟进的客户总数
     */
    long selectCustomerCountByUserid(@Param("userid") String userid,
                                     @Param("name") String name);

    /** 会员增长:近12个月按首次添加时间聚合的新增客户数(销售总览大屏) */
    java.util.List<com.bcsport.admin.vo.MemberMonthRowVO> selectMonthlyNewMembers();

}
