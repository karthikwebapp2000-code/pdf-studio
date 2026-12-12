use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn build_robots_txt(sitemap_url: &str, disallow_admin: bool) -> String {
    let mut out = String::from("User-agent: *\nAllow: /\n");
    if disallow_admin {
        out.push_str("Disallow: /admin/\nDisallow: /api/\n");
    }
    out.push_str(&format!("\nSitemap: {}\n", sitemap_url.trim()));
    out
}

#[wasm_bindgen]
pub fn build_sitemap_entry(loc: &str, lastmod: &str, priority: &str) -> String {
    format!(
        "  <url>\n    <loc>{}</loc>\n    <lastmod>{}</lastmod>\n    <priority>{}</priority>\n  </url>",
        loc.trim(),
        lastmod.trim(),
        priority.trim()
    )
}
