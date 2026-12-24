//struktura za novu kategoriju
#[derive(serde::Serialize)]
pub struct Category {
    pub category_id: i32,
    pub category_name: String,
    pub category_color: String,
}