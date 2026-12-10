extends CharacterBody2D

@onready var hitbox: Area2D = $Hitbox

var laser_scene: PackedScene = preload("res://laser.tscn")

func _ready() -> void:
	add_to_group("player")
	Input.set_mouse_mode(Input.MOUSE_MODE_HIDDEN)

func _process(delta: float) -> void:
	global_position = get_global_mouse_position()
	move_and_slide()

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
			shoot_laser()

func shoot_laser() -> void:
	var laser = laser_scene.instantiate()
	get_tree().current_scene.add_child(laser)
	laser.global_position = global_position
