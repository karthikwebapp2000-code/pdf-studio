use wasm_bindgen::prelude::*;
use serde_json::{Map, Value};

#[wasm_bindgen]
pub fn csv_to_json(input: &str) -> Result<String, JsValue> {
    let mut rdr = csv::Reader::from_reader(input.as_bytes());
    let headers = rdr
        .headers()
        .map_err(|e| JsValue::from_str(&e.to_string()))?
        .clone();

    let mut rows: Vec<Value> = Vec::new();
    for record in rdr.records() {
        let rec = record.map_err(|e| JsValue::from_str(&e.to_string()))?;
        let mut obj = Map::new();
        for (i, header) in headers.iter().enumerate() {
            let val = rec.get(i).unwrap_or("").trim();
            obj.insert(header.trim().to_string(), Value::String(val.to_string()));
        }
        rows.push(Value::Object(obj));
    }

    serde_json::to_string_pretty(&rows).map_err(|e| JsValue::from_str(&e.to_string()))
}
