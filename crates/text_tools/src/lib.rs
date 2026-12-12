use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[wasm_bindgen]
pub fn init_panic_hook() {
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();
}

#[derive(Serialize, Deserialize)]
pub struct TextStats {
    pub characters: usize,
    pub characters_no_spaces: usize,
    pub words: usize,
    pub sentences: usize,
    pub lines: usize,
    pub reading_time_seconds: f64,
}

#[wasm_bindgen]
pub fn analyze_text(text: &str) -> JsValue {
    let characters = text.chars().count();
    let characters_no_spaces = text.chars().filter(|c| !c.is_whitespace()).count();
    let words = text.split_whitespace().count();
    let sentences = text.split(&['.', '!', '?'][..]).filter(|s| !s.trim().is_empty()).count();
    let lines = text.lines().count();
    let reading_time_seconds = (words as f64 / 200.0) * 60.0;

    let stats = TextStats {
        characters,
        characters_no_spaces,
        words,
        sentences,
        lines,
        reading_time_seconds,
    };

    serde_wasm_bindgen::to_value(&stats).unwrap_or(JsValue::NULL)
}

#[wasm_bindgen]
pub fn transform_case(input: &str, mode: &str) -> String {
    match mode {
        "upper" => input.to_uppercase(),
        "lower" => input.to_lowercase(),
        "title" => {
            let mut result = String::new();
            let mut capitalize_next = true;
            for c in input.chars() {
                if c.is_whitespace() || c == '_' || c == '-' {
                    capitalize_next = true;
                    result.push(c);
                } else if capitalize_next {
                    result.extend(c.to_uppercase());
                    capitalize_next = false;
                } else {
                    result.extend(c.to_lowercase());
                }
            }
            result
        }
        "camel" => {
            let words: Vec<&str> = input
                .split(|c: char| !c.is_alphanumeric())
                .filter(|s| !s.is_empty())
                .collect();
            let mut result = String::new();
            for (i, word) in words.iter().enumerate() {
                if i == 0 {
                    result.push_str(&word.to_lowercase());
                } else {
                    let mut chars = word.chars();
                    if let Some(first) = chars.next() {
                        result.extend(first.to_uppercase());
                        result.extend(chars.map(|c| c.to_lowercase()).flatten());
                    }
                }
            }
            result
        }
        "snake" => {
            let words: Vec<&str> = input
                .split(|c: char| !c.is_alphanumeric())
                .filter(|s| !s.is_empty())
                .collect();
            words.iter().map(|w| w.to_lowercase()).collect::<Vec<_>>().join("_")
        }
        "kebab" => {
            let words: Vec<&str> = input
                .split(|c: char| !c.is_alphanumeric())
                .filter(|s| !s.is_empty())
                .collect();
            words.iter().map(|w| w.to_lowercase()).collect::<Vec<_>>().join("-")
        }
        "constant" => {
            let words: Vec<&str> = input
                .split(|c: char| !c.is_alphanumeric())
                .filter(|s| !s.is_empty())
                .collect();
            words.iter().map(|w| w.to_uppercase()).collect::<Vec<_>>().join("_")
        }
        _ => input.to_string(),
    }
}

#[wasm_bindgen]
pub fn slugify(input: &str, delimiter: &str) -> String {
    let clean: String = input
        .chars()
        .map(|c| if c.is_alphanumeric() { c.to_ascii_lowercase() } else { ' ' })
        .collect();
    let words: Vec<&str> = clean.split_whitespace().collect();
    words.join(delimiter)
}
