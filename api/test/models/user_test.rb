# frozen_string_literal: true

require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "creates with password" do
    u = User.new(email: "a@b.com", password: "secret12", password_confirmation: "secret12", role: :hr_admin)
    assert u.valid?
    assert u.save
    assert u.authenticate("secret12")
  end

  test "normalizes email" do
    u = User.create!(email: "  Mix@Case.COM  ", password: "secret12", password_confirmation: "secret12", role: :hr_readonly)
    assert_equal "mix@case.com", u.email
  end

  test "role enum" do
    assert User.roles.key?("hr_readonly")
    assert User.roles.key?("hr_admin")
  end
end
