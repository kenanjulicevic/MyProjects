use rusqlite::Connection;

pub fn add_category(conn: &Connection){
    conn.execute(
        "INSERT INTO categories (
            category_name, 
            category_color
        ) 
        VALUES (?, ?)"
    ).expect("Failed to add category"); 
}