extends CanvasLayer

@onready var exit_button = $UI/VBoxContainer/exit

func _ready():
	Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
	layer = 10
	
	# Provjeri je li dugme već povezano da ne bismo dobili grešku
	if not exit_button.is_connected("pressed", _on_exit_pressed):
		exit_button.pressed.connect(_on_exit_pressed)

func _on_exit_pressed() -> void:
	get_tree().quit()


func _on_playagain_pressed() -> void:
	get_tree().paused = false
	Engine.time_scale = 1
	get_tree().reload_current_scene()
