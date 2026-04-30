# frozen_string_literal: true

class Employee < ApplicationRecord
  ISO_COUNTRY = /\A[A-Z]{2}\z/.freeze

  belongs_to :department, optional: true
  belongs_to :employment_type, optional: true

  before_validation :normalize_country

  validates :full_name, presence: true
  validates :job_title, presence: true
  validates :country, presence: true, format: { with: ISO_COUNTRY, message: "must be ISO 3166-1 alpha-2 (e.g. US)" }
  validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }, uniqueness: { case_sensitive: false }
  validates :salary_cents, numericality: { only_integer: true, greater_than: 0 }

  def self.paginated(relation: all, page:, per_page:)
    page = page.to_i
    page = 1 if page < 1
    per = per_page.to_i
    per = 25 if per < 1
    per = 100 if per > 100

    rel = relation.includes(:department, :employment_type).order(:id)
    total = rel.count
    records = rel.offset((page - 1) * per).limit(per).to_a

    [ records, { page:, per_page: per, total_count: total } ]
  end

  def as_api_json
    {
      id:,
      full_name:,
      job_title:,
      country:,
      salary_cents:,
      email:,
      department: department&.name,
      department_id: department_id,
      employment_type: employment_type&.name,
      employment_type_id: employment_type_id,
      joined_on: joined_on&.iso8601
    }
  end

  private

  def normalize_country
    self.country = country.to_s.strip.upcase.presence
  end
end
