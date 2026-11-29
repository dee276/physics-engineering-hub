variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "physics-hub"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "local"
}

variable "frontend_port" {
  description = "Frontend host port"
  type        = number
  default     = 8081
}
variable "frontend_image" {
  description = "Prebuilt frontend Docker image"
  type        = string
  default     = "physics-hub-frontend:local"
}
