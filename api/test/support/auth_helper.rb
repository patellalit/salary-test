# frozen_string_literal: true

module AuthHelper
  def auth_headers(user)
    { "Authorization" => "Bearer #{JwtIssuer.encode(user)}" }
  end
end
