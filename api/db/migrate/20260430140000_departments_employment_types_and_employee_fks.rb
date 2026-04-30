# frozen_string_literal: true

class DepartmentsEmploymentTypesAndEmployeeFks < ActiveRecord::Migration[8.0]
  def up
    create_table :departments do |t|
      t.string :name, null: false
      t.timestamps
    end
    add_index :departments, :name, unique: true

    create_table :employment_types do |t|
      t.string :name, null: false
      t.timestamps
    end
    add_index :employment_types, :name, unique: true

    add_reference :employees, :department, foreign_key: true, null: true
    add_reference :employees, :employment_type, foreign_key: true, null: true

    say_with_time "backfill_department_and_employment_type_ids" do
      Employee.reset_column_information
      Employee.where.not(department: [ nil, "" ]).find_each do |e|
        d = Department.find_or_create_by!(name: e.read_attribute(:department).to_s.strip)
        e.update_columns(department_id: d.id)
      end
      Employee.where.not(employment_type: [ nil, "" ]).find_each do |e|
        et = EmploymentType.find_or_create_by!(name: e.read_attribute(:employment_type).to_s.strip)
        e.update_columns(employment_type_id: et.id)
      end
    end

    remove_column :employees, :department, :string
    remove_column :employees, :employment_type, :string
  end

  def down
    add_column :employees, :department, :string
    add_column :employees, :employment_type, :string

    Employee.reset_column_information
    Employee.find_each do |e|
      dname = Department.find_by(id: e.department_id)&.name
      etname = EmploymentType.find_by(id: e.employment_type_id)&.name
      e.update_columns(department: dname, employment_type: etname)
    end

    remove_reference :employees, :employment_type, foreign_key: true
    remove_reference :employees, :department, foreign_key: true
    drop_table :employment_types
    drop_table :departments
  end
end
