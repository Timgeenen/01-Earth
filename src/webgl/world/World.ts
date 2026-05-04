import { type Experience } from "@webgl";
import { Earth, Atmosphere, Stars } from "@world";

export default class World {
    /* ======================
    * Properties
    ====================== */
    public atmosphere: Atmosphere;
    public earth: Earth;
    public stars: Stars;



    /* ======================
    * Setup
    ====================== */
    constructor(experience: Experience) {
        this.atmosphere = new Atmosphere(experience);
        this.earth = new Earth(experience);
        this.stars = new Stars(experience);
    }



    /* ======================
    * Methods
    ====================== */
    
}