# frozen_string_literal: true

# Abuse protection for credential and refresh endpoints.
# Disabled in test to keep request specs deterministic.
Rack::Attack.enabled =
  !(Rails.env.test? || ActiveModel::Type::Boolean.new.cast(ENV.fetch("DISABLE_RACK_ATTACK", "false")))

Rack::Attack.throttled_response_retry_after_header = true

Rack::Attack.throttled_responder = lambda do |request|
  match = request.env["rack.attack.match_data"]
  retry_after = match ? match[:period] : nil
  headers = retry_after.present? ? { "Retry-After" => retry_after.ceil.to_s } : {}
  headers["Content-Type"] = "application/json"
  body = { errors: { base: [ "Too many requests. Please wait and retry." ] } }.to_json
  [ 429, headers, [ body ] ]
end

Rack::Attack.throttle("logins/ip", limit: 15, period: 1.minute) do |req|
  req.ip if req.path == "/api/v1/session" && req.post?
end

Rack::Attack.throttle("session_refresh/ip", limit: 30, period: 1.minute) do |req|
  req.ip if req.path == "/api/v1/session/refresh" && req.post?
end
