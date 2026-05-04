import * as THREE from 'three/webgpu'
import { dot, Fn, normalView, positionViewDirection, smoothstep } from "three/tsl";

export default class Shaders {

    constructor() {
    }
    
    public getFresnel(uFresnelLow: THREE.UniformNode<"float", number>, uFresnelHigh: THREE.UniformNode<"float", number>) {
        return Fn(() => {
            return smoothstep(uFresnelLow, uFresnelHigh, dot(positionViewDirection, normalView))
        })()
    }
}