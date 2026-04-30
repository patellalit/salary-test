# frozen_string_literal: true

class EmployeeSearch
  def self.call(raw)
    params = raw.to_h.stringify_keys
    scope = Employee.all

    if (c = params["country"].presence)
      scope = scope.where(country: c.to_s.strip.upcase)
    end

    if (t = params["job_title"].presence)
      like = "%#{ActiveRecord::Base.sanitize_sql_like(t.strip)}%"
      scope = scope.where("LOWER(job_title) LIKE LOWER(?)", like)
    end

    if (id = params["department_id"].presence)
      scope = scope.where(department_id: id.to_i)
    end

    if (id = params["employment_type_id"].presence)
      scope = scope.where(employment_type_id: id.to_i)
    end

    if (g = params["salary_cents_gte"].presence)
      scope = scope.where("salary_cents >= ?", g.to_i)
    end

    if (l = params["salary_cents_lte"].presence)
      scope = scope.where("salary_cents <= ?", l.to_i)
    end

    if (ja = params["joined_on_after"].presence)
      d = parse_date(ja)
      return Employee.none unless d

      scope = scope.where("joined_on >= ?", d)
    end

    if (jb = params["joined_on_before"].presence)
      d = parse_date(jb)
      return Employee.none unless d

      scope = scope.where("joined_on <= ?", d)
    end

    scope
  end

  def self.parse_date(s)
    Date.iso8601(s.to_s)
  rescue ArgumentError
    nil
  end
  private_class_method :parse_date
end
