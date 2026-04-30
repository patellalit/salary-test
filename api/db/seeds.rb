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

# Dropdown lists for employees UI
%w[Engineering Product People Finance Operations Legal Sales].each do |name|
  Department.find_or_create_by!(name:)
end

%w[full_time part_time contract].each do |name|
  EmploymentType.find_or_create_by!(name:)
end
