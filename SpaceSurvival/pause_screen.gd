extends CanvasLayer

func _ready():
	Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
	print("PAUSE MENU CHILDREN:")
	for child in get_children():
		print(child.name)

func _on_exit_pressed() -> void:
	get_tree().quit() 


func _on_resume_pressed() -> void:
	get_parent().resume_game() 
