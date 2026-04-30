Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check
  get "openapi.yaml", to: "openapi#show"

  namespace :api do
    namespace :v1 do
      get "health", to: "health#show"

      resource :session, only: %i[create show destroy] do
        post :refresh, on: :member
      end
      resources :departments, only: %i[index create update destroy]
      resources :employment_types, only: %i[index create update destroy]
      resources :employees, only: %i[index show create update destroy] do
        collection { get :export }
      end
      get "stats/by_country/:country", to: "stats#by_country"
      get "stats/by_title", to: "stats#by_title"
      get "stats/joins_timeseries", to: "stats#joins_timeseries"
    end
  end
end
