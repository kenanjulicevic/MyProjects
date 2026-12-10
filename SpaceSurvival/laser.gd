extends Area2D

var speed = 700*2

func _ready() -> void:
	area_entered.connect(_on_area_entered)

func _process(delta: float) -> void:
	position.y = position.y - speed * delta

func _on_area_entered(area: Area2D) -> void:
	if area.is_in_group("meteor"):
		get_tree().current_scene.add_destroyed()
		area.queue_free()
		queue_free()
