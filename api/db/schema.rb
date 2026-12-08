# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_08_150000) do
  create_table "appointments", force: :cascade do |t|
    t.integer "dog_id", null: false
    t.integer "groomer_id", null: false
    t.integer "service_id", null: false
    t.datetime "start_time", null: false
    t.string "status", default: "booked", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["dog_id"], name: "index_appointments_on_dog_id"
    t.index ["groomer_id"], name: "index_appointments_on_groomer_id"
    t.index ["service_id"], name: "index_appointments_on_service_id"
  end

  create_table "clients", force: :cascade do |t|
    t.string "name"
    t.string "phone"
    t.string "email"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "dogs", force: :cascade do |t|
    t.string "name"
    t.string "breed"
    t.string "size"
    t.integer "client_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_dogs_on_client_id"
  end

  create_table "groomers", force: :cascade do |t|
    t.string "name"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "day_off"
  end

  create_table "services", force: :cascade do |t|
    t.string "name"
    t.integer "duration_minutes"
    t.decimal "price", precision: 8, scale: 2
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  add_foreign_key "appointments", "dogs"
  add_foreign_key "appointments", "groomers"
  add_foreign_key "appointments", "services"
  add_foreign_key "dogs", "clients"
end
