extends Area2D

var speed: int
var rotation_speed: int
var velocity: Vector2


func _ready():
	add_to_group("meteor")

	var rng = RandomNumberGenerator.new()

	var width = get_viewport().get_visible_rect().size.x

	var random_x = rng.randi_range(0, int(width))
	var random_y = rng.randi_range(-150, -50)

	position = Vector2(random_x, random_y)

	speed = rng.randi_range(200, 500)
	rotation_speed = rng.randi_range(40, 100)

	var direction = Vector2(
		rng.randf_range(-1, 1),
		1.0
	).normalized()

	velocity = direction * speed


func _process(delta):
	position += velocity * delta
	rotation_degrees += rotation_speed * delta
