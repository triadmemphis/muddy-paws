class Dog < ApplicationRecord
  SIZES = %w[small medium large]

  belongs_to :client
  has_many :appointments, dependent: :destroy

  validates :name, presence: true
  validates :size, inclusion: { in: SIZES }
end
