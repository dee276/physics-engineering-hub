output "frontend_url" {
  description = "Physics Engineering Hub URL"
  value       = "http://localhost:${var.frontend_port}"
}

output "container_name" {
  description = "Frontend container name"
  value       = docker_container.frontend.name
}

output "network_name" {
  description = "Docker network name"
  value       = docker_network.physics_network.name
}

output "image_id" {
  description = "Frontend Docker image ID"
  value       = data.docker_image.frontend.id
}
