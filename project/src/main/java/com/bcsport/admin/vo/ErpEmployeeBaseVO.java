package com.bcsport.admin.vo;

import lombok.Data;

/**
 * 伯俊ERP员工现值（HR_EMPLOYEE，按工号定位）
 * <p>
 * 离职同步走变动同一接口 ObjectModify，必填入参须随报文发送，取值一律回显 ERP 现值
 * （不取 IHR：离职者的 IHR 部门名可能已漂移，回显 ERP 自己的值不会卡住离职）。
 */
@Data
public class ErpEmployeeBaseVO {

    /** HR_EMPLOYEE.ID，ObjectModify 定位用 */
    private Long id;

    /** 工号 */
    private String empNo;

    /** 姓名 */
    private String name;

    /** 经销商名称 C_CUSTOMER.NAME */
    private String customerName;

    /** 店仓名称 C_STORE.NAME */
    private String storeName;

    /** 手机号 */
    private String handset;

    /** 在职状况字典值：I 在职 / D 离职 / R 退休 / E 其他 / T 待聘 */
    private String incumbencySts;

    /** 是否营业员 Y/N */
    private String issaler;

    /** 是否有效 Y/N（N=作废） */
    private String isactive;
}
