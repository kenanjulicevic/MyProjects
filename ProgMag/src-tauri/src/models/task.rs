// struktura za novi task
#[derive(serde::Serialize)]
pub struct Task{
    pub task_id: i32,
    pub task_name: String,
    pub task_description: Option<String>,
    pub category_id: Option<i32>,
    pub task_status: TaskStatus,
    pub task_priority: TaskPriority,
    pub task_deadline: Option<i64>,
    pub task_created_at: i64,
}
#[derive(serde::Serialize)]
pub enum TaskStatus {
    Pending,
    InProgress,
    Completed,
}
#[derive(serde::Serialize)]
pub enum TaskPriority {
    Low,
    Medium,
    High,
}