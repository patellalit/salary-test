# frozen_string_literal: true

require "test_helper"

class JwtIssuerTest < ActiveSupport::TestCase
  setup do
    @user = User.create!(
      email: "jwt@test.local",
      password: "secret12",
      password_confirmation: "secret12",
      role: :hr_admin
    )
  end

  test "encode_access decodes as access" do
    token = JwtIssuer.encode_access(@user)
    payload = JwtIssuer.decode(token)
    assert_equal @user.id, payload["uid"]
    assert_equal JwtIssuer::TYP_ACCESS, payload["typ"]
  end

  test "encode_refresh decodes as refresh only with expected typ" do
    token = JwtIssuer.encode_refresh(@user)
    refute JwtIssuer.decode(token), "access decode must reject refresh token"
    refresh_payload = JwtIssuer.decode(token, expected_typ: JwtIssuer::TYP_REFRESH)
    assert_equal @user.id, refresh_payload["uid"]
  end

  test "encode alias produces access token" do
    payload = JwtIssuer.decode(JwtIssuer.encode(@user))
    assert_equal JwtIssuer::TYP_ACCESS, payload["typ"]
  end
end
