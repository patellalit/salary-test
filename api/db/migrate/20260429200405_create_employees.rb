class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees do |t|
      t.string :full_name, null: false
      t.string :job_title, null: false
      t.string :country, limit: 2, null: false
      t.string :email, null: false
      t.integer :salary_cents, null: false, default: 0
      t.string :department
      t.string :employment_type
      t.date :joined_on

      t.timestamps
    end

    add_index :employees, :email, unique: true
    add_index :employees, :country
    add_index :employees, %i[country job_title]
  end
end
