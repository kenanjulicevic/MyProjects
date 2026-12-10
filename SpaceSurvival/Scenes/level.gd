extends Node2D

@onready var pause_menu = $PauseMenu
@onready var game_over_node = $GameOver

var paused = false
var game_over_active = false

var total_time_in_secs: int = 0
var meteor_scene: PackedScene = load("res://Scenes/meteor.tscn")

var destroyed_count = 0


func _ready():
	get_tree().paused = false
	Engine.time_scale = 1
	game_over_node.hide()
	pause_menu.hide()

	# Povezivanje Player Hitboxa sa Meteor Area2D objektima
	var player = get_node("Player")
	var hitbox = player.get_node("Hitbox")

	if hitbox:
		hitbox.area_entered.connect(_on_player_hit)
		print("Player Hitbox connected to Meteor Areas!")


func _on_player_hit(area: Area2D):
	if area.is_in_group("meteor"):
		print("Player hit meteor!")
		trigger_game_over()


func _process(delta: float) -> void:
	if Input.is_action_just_pressed("ui_pause") and not game_over_active:
		pauseMenu()


func pauseMenu():
	if paused:
		pause_menu.hide()
		get_tree().paused = false
	else:
		pause_menu.show()
		get_tree().paused = true

	paused = !paused


func _on_timer_timeout():
	total_time_in_secs += 1

	var min = int(total_time_in_secs / 60)
	var sec = int(total_time_in_secs - min * 60)

	$Label.text = '%02d:%02d' % [min, sec]


func _on_meteor_timer_timeout():
	var meteor = meteor_scene.instantiate()
	$Meteors.add_child(meteor)

func add_destroyed():
	destroyed_count += 1
	$DCount.text = str(destroyed_count)

func trigger_game_over():
	if game_over_active:
		return

	game_over_active = true

	print("GAME OVER ACTIVATED!")

	pause_menu.hide()
	game_over_node.show()

	get_tree().paused = true
	print("Game Over screen displayed!")
	

func resume_game():
	paused = false
	pause_menu.hide()
	get_tree().paused = false
	Engine.time_scale = 1
