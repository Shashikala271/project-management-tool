import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: String,
    description: String,
    createdBy: String
});

export default mongoose.model("Project", projectSchema);