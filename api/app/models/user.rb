# frozen_string_literal: true

class User < ApplicationRecord
  has_secure_password

  enum :role, { hr_readonly: 0, hr_admin: 1 }, validate: true

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, uniqueness: { case_sensitive: false }

  def as_api_json
    {
      id:,
      email:,
      role:
    }
  end
end
