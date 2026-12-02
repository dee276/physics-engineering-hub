locals {
  resource_prefix = "${var.project_name}-${var.environment}-tf"
}

# Reference an existing local Docker image
data "docker_image" "frontend" {
  name = var.frontend_image
}

# Docker network
resource "docker_network" "physics_network" {
  name   = "${local.resource_prefix}-network"
  driver = "bridge"
}

# Frontend container
resource "docker_container" "frontend" {
  name  = "${local.resource_prefix}-frontend"
  image = data.docker_image.frontend.id

  ports {
    internal = 8080
    external = var.frontend_port
    ip       = "127.0.0.1"
  }

  networks_advanced {
    name = docker_network.physics_network.name
  }

  restart = "unless-stopped"
}
