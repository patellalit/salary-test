# frozen_string_literal: true

# Demo HR users (change passwords in production).
User.find_or_create_by!(email: "hr@example.com") do |u|
  u.password = "password"
  u.password_confirmation = "password"
  u.role = :hr_admin
end

User.find_or_create_by!(email: "viewer@example.com") do |u|
  u.password = "password"
  u.password_confirmation = "password"
  u.role = :hr_readonly
end
