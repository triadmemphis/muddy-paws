Rails.application.routes.draw do
  scope :api do
    resources :clients
    resources :dogs
    resources :groomers do
      get :availability, on: :member
    end
    resources :services
    resources :appointments
    resources :due_backs, only: :index
  end

  get "up" => "rails/health#show", as: :rails_health_check
end
