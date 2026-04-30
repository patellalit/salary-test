# frozen_string_literal: true

namespace :employees do
  desc "Bulk seed 10,000 employees (CLEAR=1 truncates first). Requires db/seed_data/*.txt"
  task seed: :environment do
    require "benchmark"

    first_path = Rails.root.join("db/seed_data/first_names.txt")
    last_path = Rails.root.join("db/seed_data/last_names.txt")
    raise "Missing #{first_path}" unless first_path.file?
    raise "Missing #{last_path}" unless last_path.file?

    firsts = first_path.read.split("\n").map(&:strip).reject(&:empty?)
    lasts = last_path.read.split("\n").map(&:strip).reject(&:empty?)
    raise "Need non-empty name lists" if firsts.empty? || lasts.empty?

    titles = [
      "Software Engineer", "Product Designer", "People Partner", "Data Analyst",
      "Engineering Manager", "HR Generalist", "Finance Analyst", "Recruiter",
      "Staff Engineer", "Director of Engineering"
    ].freeze
    countries = %w[US GB IN DE CA FR NL AU JP BR SG ES IT MX].freeze
    dept_records = %w[Engineering Product People Finance Operations Legal Sales].map { |n| Department.find_or_create_by!(name: n) }
    et_records = %w[full_time part_time contract].map { |n| EmploymentType.find_or_create_by!(name: n) }

    if ENV["CLEAR"].to_s == "1"
      Employee.delete_all
    end

    now = Time.current
    rows = []
    10_000.times do |i|
      fn = firsts[i % firsts.size]
      ln = lasts[(i / firsts.size) % lasts.size]
      country = countries[i % countries.size]
      rows << {
        full_name: "#{fn} #{ln}",
        job_title: titles[i % titles.size],
        country: country,
        email: "seed.employee.#{i}@example.test",
        salary_cents: 35_000_00 + ((i * 1_337) % 450_000_00),
        department_id: dept_records[i % dept_records.size].id,
        employment_type_id: et_records[i % et_records.size].id,
        joined_on: Date.current - Random.new(i + 9_043).rand(5475),
        created_at: now,
        updated_at: now
      }
    end

    elapsed = Benchmark.realtime do
      Employee.transaction do
        rows.each_slice(500) do |slice|
          Employee.insert_all!(slice)
        end
      end
    end

    puts "Inserted #{Employee.count} employees in #{elapsed.round(3)}s"
  end
end
