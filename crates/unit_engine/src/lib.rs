use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn celsius_to_fahrenheit(c: f64) -> f64 {
    (c * 9.0 / 5.0) + 32.0
}

#[wasm_bindgen]
pub fn kilometers_to_miles(km: f64) -> f64 {
    km * 0.621371
}

#[wasm_bindgen]
pub fn int_to_roman(mut num: u32) -> String {
    if num == 0 || num > 3999 {
        return String::from("Out of range (1-3999)");
    }
    let table = [
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
        (100, "C"), (90, "XC"), (50, "L"), (40, "XL"),
        (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
    ];
    let mut out = String::new();
    for &(val, sym) in &table {
        while num >= val {
            out.push_str(sym);
            num -= val;
        }
    }
    out
}
