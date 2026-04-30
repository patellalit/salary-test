# frozen_string_literal: true

class EmploymentType < ApplicationRecord
  has_many :employees, dependent: :restrict_with_exception

  before_validation :normalize_name

  validates :name, presence: true, uniqueness: { case_sensitive: false }

  def as_api_json
    { id:, name:, created_at: created_at.iso8601(3), updated_at: updated_at.iso8601(3) }
  end

  private

  def normalize_name
    self.name = name.to_s.strip.presence
  end
end
