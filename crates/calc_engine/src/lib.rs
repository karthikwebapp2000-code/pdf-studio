use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct EmiResult {
    pub monthly_emi: f64,
    pub total_payment: f64,
    pub total_interest: f64,
}

#[wasm_bindgen]
pub fn calculate_emi(principal: f64, annual_rate_pct: f64, years: u32) -> Result<JsValue, JsValue> {
    if principal <= 0.0 || annual_rate_pct <= 0.0 || years == 0 {
        return Err(JsValue::from_str("Principal, rate, and years must be positive"));
    }
    let r = annual_rate_pct / 12.0 / 100.0;
    let n = (years * 12) as f64;
    let factor = (1.0 + r).powf(n);
    let monthly_emi = (principal * r * factor) / (factor - 1.0);
    let total_payment = monthly_emi * n;
    let total_interest = total_payment - principal;

    let res = EmiResult {
        monthly_emi,
        total_payment,
        total_interest,
    };
    Ok(serde_wasm_bindgen::to_value(&res).unwrap_or(JsValue::NULL))
}

#[wasm_bindgen]
pub fn calculate_compound_interest(initial: f64, monthly: f64, annual_rate_pct: f64, years: u32) -> f64 {
    let r = annual_rate_pct / 100.0 / 12.0;
    let months = years * 12;
    let mut balance = initial;
    for _ in 0..months {
        balance = balance * (1.0 + r) + monthly;
    }
    balance
}
