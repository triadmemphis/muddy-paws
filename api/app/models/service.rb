class Service < ApplicationRecord
  has_many :appointments

  validates :name, :duration_minutes, :price, presence: true
end
