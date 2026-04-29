# frozen_string_literal: true

require "test_helper"

class EmployeeTest < ActiveSupport::TestCase
  def build_employee(attrs = {})
    Employee.new(
      {
        full_name: "Ada Lovelace",
        job_title: "Engineer",
        country: "us",
        email: "ada@example.com",
        salary_cents: 120_000_00
      }.merge(attrs)
    )
  end

  test "valid with required attributes" do
    assert build_employee.valid?
  end

  test "normalizes country to uppercase ISO-2" do
    e = build_employee(country: "gb")
    e.valid?
    assert_equal "GB", e.country
  end

  test "rejects invalid country format" do
    e = build_employee(country: "USA")
    assert_not e.valid?
    assert_includes e.errors[:country], "must be ISO 3166-1 alpha-2 (e.g. US)"
  end

  test "rejects non-positive salary_cents" do
    e = build_employee(salary_cents: 0)
    assert_not e.valid?
    e = build_employee(salary_cents: -1)
    assert_not e.valid?
  end

  test "requires unique email" do
    build_employee(email: "dup@example.com").save!
    e2 = build_employee(email: "dup@example.com")
    assert_not e2.valid?
    assert_includes e2.errors[:email], "has already been taken"
  end
end
