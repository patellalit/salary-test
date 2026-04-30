# frozen_string_literal: true

require "test_helper"

class EmployeeSearchTest < ActiveSupport::TestCase
  setup do
    Employee.delete_all
    Department.delete_all
    EmploymentType.delete_all
    @eng = Department.create!(name: "Eng")
    @product = Department.create!(name: "Product")
    @ft = EmploymentType.create!(name: "full_time")
    Employee.create!(
      full_name: "A", job_title: "Engineer", country: "US", email: "a@x.com", salary_cents: 100_00,
      department: @eng, employment_type: @ft
    )
    Employee.create!(
      full_name: "B", job_title: "Designer", country: "US", email: "b@x.com", salary_cents: 200_00,
      department: @product, employment_type: @ft
    )
    Employee.create!(
      full_name: "C", job_title: "Engineer", country: "GB", email: "c@x.com", salary_cents: 300_00,
      department: @eng, employment_type: @ft
    )
  end

  test "filters by country" do
    assert_equal 2, EmployeeSearch.call({ "country" => "us" }).count
  end

  test "filters by job_title substring case insensitive" do
    ids = EmployeeSearch.call({ "job_title" => "eng" }).pluck(:id)
    assert_equal 2, ids.size
  end

  test "filters by department_id" do
    assert_equal 2, EmployeeSearch.call({ "department_id" => @eng.id.to_s }).count
  end

  test "filters by employment_type_id" do
    assert_equal 3, EmployeeSearch.call({ "employment_type_id" => @ft.id.to_s }).count
  end

  test "filters by salary range" do
    assert_equal 1, EmployeeSearch.call({ "salary_cents_gte" => "15000", "salary_cents_lte" => "25000" }).count
  end

  test "invalid joined_on_after returns no rows" do
    assert_equal 0, EmployeeSearch.call({ "joined_on_after" => "not-a-date" }).count
  end
end
