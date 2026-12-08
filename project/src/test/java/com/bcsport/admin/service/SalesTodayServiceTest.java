package com.bcsport.admin.service;

import com.bcsport.admin.vo.SalesTodayVO;
import com.bcsport.admin.vo.TodayBillVO;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SalesTodayServiceTest {

    private static TodayBillVO bill(String src, long id, int hour, String store, String amount) {
        TodayBillVO b = new TodayBillVO();
        b.setSrc(src);
        b.setBillId(id);
        b.setBillTime(new GregorianCalendar(2026, Calendar.DECEMBER, 8, hour, 0).getTime());
        b.setStoreCode(store);
        b.setStoreName(store);
        b.setAmount(new BigDecimal(amount));
        return b;
    }

    @Test
    void returnsReduceAmountButAreNotCountedAsOrders() {
        SalesTodayVO vo = SalesTodayService.summarize(Arrays.asList(
                bill("RETAIL", 1, 9, "A", "300"),
                bill("SALE", 1, 10, "B", "500"),
                bill("RETURN", 2, 10, "A", "-100")), new Date());

        assertEquals(new BigDecimal("700"), vo.getSalesAmount());
        assertEquals(2, vo.getOrderCount());
        assertEquals(new BigDecimal("350.00"), vo.getAvgOrderAmount());
        assertEquals(new BigDecimal("400"), vo.getHourly().get(10));
        assertEquals("B", vo.getStores().get(0).getCode());
        assertEquals(new BigDecimal("200"), vo.getStores().get(1).getAmount());
    }

    @Test
    void emptyDayGivesZeros() {
        SalesTodayVO vo = SalesTodayService.summarize(Collections.emptyList(), new Date());

        assertEquals(BigDecimal.ZERO, vo.getSalesAmount());
        assertEquals(BigDecimal.ZERO, vo.getAvgOrderAmount());
        assertEquals(0, vo.getLatest().size());
    }
}
