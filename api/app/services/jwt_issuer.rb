# frozen_string_literal: true

require "jwt"

class JwtIssuer
  class << self
    def encode(user)
      payload = { "uid" => user.id, "exp" => 24.hours.from_now.to_i }
      JWT.encode(payload, secret, "HS256")
    end

    def decode(token)
      return nil if token.blank?

      JWT.decode(token, secret, true, { algorithm: "HS256" }).first
    rescue JWT::DecodeError, JWT::ExpiredSignature
      nil
    end

    private

    def secret
      Rails.application.secret_key_base
    end
  end
end
